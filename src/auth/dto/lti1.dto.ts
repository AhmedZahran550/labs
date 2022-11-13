import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';

const passwordRegex =
  /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!.]).{8,64}$/;
export class LTI1Dto {
  @IsEmail()
  @IsNotEmpty()
  username: string;

  // @Matches(passwordRegex)
  @IsNotEmpty()
  password: string;
  // oauth_nonce: string;
  // oauth_consumer_key: number;
  // user_id: number;
  // roles: string;
  // context_id: number;
  // lms_Id: string;
  // lis_outcome_service_url: string;
  // lis_result_sourcedid: string;
  // oauth_signature_method: string;
  // oauth_timestamp: number;
  // oauth_version: string;
  // oauth_signature: string;
  // ext_lms: string;
  // lis_person_sourcedid: string;
  // context_label: string;
  // context_title: string;
  // resource_link_title: string;
  // resource_link_description: string;
  // resource_link_id: string;
  // context_type: string;
  // lis_course_section_sourcedid: string;
  // lis_person_name_given: string;
  // lis_person_name_family: string;
  // lis_person_name_full: string;
  // ext_user_username: string;
  // lis_person_contact_email_primary: string;
  // launch_presentation_locale: string;
  // tool_consumer_info_product_family_code: string;
  // tool_consumer_info_version: string;
  // oauth_callback: string;
  // lti_version: string;
  // lti_message_type: string;
  // tool_consumer_instance_guid: string;
  // tool_consumer_instance_name: string;
  // tool_consumer_instance_description: string;
  // launch_presentation_document_target: string;
  // launch_presentation_return_url: string;
}
